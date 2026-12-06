// Demonlist Editor: programa de Windows con ventana propia (WebView2).
// Carga editor\editor.html y le da acceso SOLO a los archivos de la carpeta de la web.
package main

import (
	"encoding/base64"
	"errors"
	"io/fs"
	"os"
	"os/exec"
	"path/filepath"
	"strings"
	"syscall"
	"unsafe"

	webview2 "github.com/jchv/go-webview2"
)

var root string

func msgBox(title, text string) {
	p := syscall.NewLazyDLL("user32.dll").NewProc("MessageBoxW")
	t, _ := syscall.UTF16PtrFromString(text)
	c, _ := syscall.UTF16PtrFromString(title)
	p.Call(0, uintptr(unsafe.Pointer(t)), uintptr(unsafe.Pointer(c)), 0x10)
}

// Convierte una ruta relativa de la web en una ruta real, sin permitir salir de la carpeta.
func abs(rel string) (string, error) {
	rel = strings.ReplaceAll(rel, "\\", "/")
	if rel == "" || strings.HasPrefix(rel, "/") || strings.Contains(rel, ":") {
		return "", errors.New("ruta no permitida: " + rel)
	}
	for _, part := range strings.Split(rel, "/") {
		if part == ".." {
			return "", errors.New("ruta no permitida: " + rel)
		}
	}
	return filepath.Join(root, filepath.FromSlash(rel)), nil
}

func goInfo() string { return filepath.Base(root) }

func goRead(rel string) (string, error) {
	p, err := abs(rel)
	if err != nil {
		return "", err
	}
	b, err := os.ReadFile(p)
	return string(b), err
}

func goReadB64(rel string) (string, error) {
	p, err := abs(rel)
	if err != nil {
		return "", err
	}
	b, err := os.ReadFile(p)
	if err != nil {
		return "", err
	}
	return base64.StdEncoding.EncodeToString(b), nil
}

func goWrite(rel string, text string) error {
	p, err := abs(rel)
	if err != nil {
		return err
	}
	if err := os.MkdirAll(filepath.Dir(p), 0o755); err != nil {
		return err
	}
	return os.WriteFile(p, []byte(text), 0o644)
}

func goWriteB64(rel string, data string) error {
	p, err := abs(rel)
	if err != nil {
		return err
	}
	raw, err := base64.StdEncoding.DecodeString(data)
	if err != nil {
		return err
	}
	if err := os.MkdirAll(filepath.Dir(p), 0o755); err != nil {
		return err
	}
	return os.WriteFile(p, raw, 0o644)
}

func goRemove(rel string) error {
	p, err := abs(rel)
	if err != nil {
		return err
	}
	return os.Remove(p)
}

func goList(rel string) ([]string, error) {
	p, err := abs(rel)
	if err != nil {
		return nil, err
	}
	entries, err := os.ReadDir(p)
	if err != nil {
		return nil, err
	}
	out := []string{}
	for _, e := range entries {
		if !e.IsDir() {
			out = append(out, e.Name())
		}
	}
	return out, nil
}

func goDirs(rel string) ([]string, error) {
	p, err := abs(rel)
	if err != nil {
		return nil, err
	}
	entries, err := os.ReadDir(p)
	if err != nil {
		return []string{}, nil
	}
	out := []string{}
	for _, e := range entries {
		if e.IsDir() {
			out = append(out, e.Name())
		}
	}
	return out, nil
}

// Todos los archivos de una carpeta (rutas relativas a ella, con "/").
func goTree(rel string) ([]string, error) {
	p, err := abs(rel)
	if err != nil {
		return nil, err
	}
	out := []string{}
	if _, err := os.Stat(p); err != nil {
		return out, nil
	}
	err = filepath.WalkDir(p, func(path string, d fs.DirEntry, err error) error {
		if err != nil {
			return err
		}
		if !d.IsDir() {
			r, e := filepath.Rel(p, path)
			if e != nil {
				return e
			}
			out = append(out, filepath.ToSlash(r))
		}
		return nil
	})
	return out, err
}

// Solo se permite borrar carpetas enteras dentro de "editor/" (las copias de seguridad).
func goRemoveAll(rel string) error {
	rel = strings.ReplaceAll(rel, "\\", "/")
	if !strings.HasPrefix(rel, "editor/") || len(rel) <= len("editor/") {
		return errors.New("solo se pueden borrar carpetas dentro de editor/")
	}
	p, err := abs(rel)
	if err != nil {
		return err
	}
	return os.RemoveAll(p)
}

// Abre una carpeta de la web en el Explorador de Windows.
func goOpen(rel string) error {
	p, err := abs(rel)
	if err != nil {
		return err
	}
	if st, err := os.Stat(p); err != nil || !st.IsDir() {
		return errors.New("la carpeta no existe")
	}
	return exec.Command("explorer", p).Start()
}

type gitResult struct {
	Ok  bool   `json:"ok"`
	Out string `json:"out"`
}

var gitAllowed = map[string]bool{"--version": true, "status": true, "add": true, "commit": true, "push": true, "pull": true, "log": true, "diff": true, "rev-parse": true, "remote": true, "branch": true}

// Ejecuta Git dentro de la carpeta de la web. Solo comandos de la lista y sin opciones peligrosas.
func goGit(args []string) gitResult {
	if len(args) == 0 || !gitAllowed[args[0]] {
		return gitResult{false, "comando de Git no permitido"}
	}
	for _, a := range args {
		if a == "-c" || strings.HasPrefix(a, "--upload-pack") || strings.HasPrefix(a, "--receive-pack") || strings.HasPrefix(a, "--exec") || strings.HasPrefix(a, "--config") {
			return gitResult{false, "opcion de Git no permitida"}
		}
	}
	cmd := exec.Command("git", append([]string{"-C", root}, args...)...)
	cmd.Env = append(os.Environ(), "GIT_TERMINAL_PROMPT=0")
	cmd.SysProcAttr = &syscall.SysProcAttr{HideWindow: true, CreationFlags: 0x08000000}
	out, err := cmd.CombinedOutput()
	text := string(out)
	if err != nil && strings.TrimSpace(text) == "" {
		text = err.Error()
	}
	return gitResult{err == nil, text}
}

func main() {
	exe, err := os.Executable()
	if err != nil {
		msgBox("Demonlist Editor", "No se pudo localizar el programa: "+err.Error())
		return
	}
	dir := filepath.Dir(exe)
	for _, c := range []string{dir, filepath.Dir(dir)} {
		if _, err := os.Stat(filepath.Join(c, "data", "levels.js")); err == nil {
			root = c
			break
		}
	}
	if root == "" {
		msgBox("Demonlist Editor", "No encuentro la carpeta de la web.\n\nDeja este programa junto a index.html (en la misma carpeta que \"data\" y \"editor\").")
		return
	}
	html, err := os.ReadFile(filepath.Join(root, "editor", "editor.html"))
	if err != nil {
		msgBox("Demonlist Editor", "No encuentro editor\\editor.html dentro de la carpeta de la web.")
		return
	}

	w := webview2.NewWithOptions(webview2.WebViewOptions{
		Debug:     false,
		AutoFocus: true,
		WindowOptions: webview2.WindowOptions{
			Title:  "Abb's Demonlist Editor",
			Width:  1280,
			Height: 900,
			Center: true,
		},
	})
	if w == nil {
		msgBox("Demonlist Editor", "No se pudo iniciar WebView2.\n\nInstala \"WebView2 Runtime\" (gratis, de Microsoft): https://developer.microsoft.com/microsoft-edge/webview2/")
		return
	}
	defer w.Destroy()

	w.Bind("goInfo", goInfo)
	w.Bind("goRead", goRead)
	w.Bind("goReadB64", goReadB64)
	w.Bind("goWrite", goWrite)
	w.Bind("goWriteB64", goWriteB64)
	w.Bind("goRemove", goRemove)
	w.Bind("goList", goList)
	w.Bind("goDirs", goDirs)
	w.Bind("goTree", goTree)
	w.Bind("goRemoveAll", goRemoveAll)
	w.Bind("goOpen", goOpen)
	w.Bind("goGit", goGit)

	w.SetHtml(string(html))
	w.Run()
}
