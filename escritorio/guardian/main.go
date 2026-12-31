//go:build windows

// guardian: bloquea las teclas que sacan de la aplicación y ajusta el ratón.
// Recibe órdenes por la entrada estándar: "bloquear 0|1", "zurdo 0|1", "velocidad 1-20", "salir".
// Si Camalápiz se cierra (aunque sea de golpe), la entrada termina y todo vuelve a como estaba.
// Los cambios del ratón son temporales: no se escriben en la configuración de Windows.
package main

import (
	"bufio"
	"os"
	"runtime"
	"strconv"
	"strings"
	"sync/atomic"
	"syscall"
	"unsafe"
)

var (
	u32      = syscall.NewLazyDLL("user32.dll")
	adv      = syscall.NewLazyDLL("advapi32.dll")
	setHook  = u32.NewProc("SetWindowsHookExW")
	nextHook = u32.NewProc("CallNextHookEx")
	getMsg   = u32.NewProc("GetMessageW")
	estado   = u32.NewProc("GetAsyncKeyState")
	swap     = u32.NewProc("SwapMouseButton")
	spi      = u32.NewProc("SystemParametersInfoW")
	regGet   = adv.NewProc("RegGetValueW")
	bloquea  atomic.Bool
)

type tecla struct {
	vk, scan, flags, time uint32
	extra                 uintptr
}

func pulsada(vk uintptr) bool { r, _, _ := estado.Call(vk); return r&0x8000 != 0 }

func gancho(n int32, w uintptr, l *tecla) uintptr {
	if n >= 0 && bloquea.Load() && prohibida(l.vk, l.flags&0x20 != 0 || pulsada(0x12), pulsada(0x11), pulsada(0x10)) {
		return 1
	}
	r, _, _ := nextHook.Call(0, uintptr(n), w, uintptr(unsafe.Pointer(l)))
	return r
}

func original(nombre string, def int) int {
	k, _ := syscall.UTF16PtrFromString(`Control Panel\Mouse`)
	v, _ := syscall.UTF16PtrFromString(nombre)
	var b [32]uint16
	t := uint32(64)
	r, _, _ := regGet.Call(0x80000001, uintptr(unsafe.Pointer(k)), uintptr(unsafe.Pointer(v)), 2, 0, uintptr(unsafe.Pointer(&b[0])), uintptr(unsafe.Pointer(&t)))
	if r != 0 {
		return def
	}
	if n, e := strconv.Atoi(syscall.UTF16ToString(b[:])); e == nil {
		return n
	}
	return def
}
func zurdo(v int)     { swap.Call(uintptr(v)) }
func velocidad(v int) { spi.Call(0x71, 0, uintptr(v), 0) }

func main() {
	botones, vel := original("SwapMouseButtons", 0), original("MouseSensitivity", 10)
	go func() {
		s := bufio.NewScanner(os.Stdin)
		for s.Scan() {
			p := strings.Fields(s.Text())
			if len(p) == 1 && p[0] == "salir" {
				break
			}
			if len(p) != 2 {
				continue
			}
			n, e := strconv.Atoi(p[1])
			if e != nil {
				continue
			}
			switch p[0] {
			case "bloquear":
				bloquea.Store(n == 1)
			case "zurdo":
				if n == 0 || n == 1 {
					zurdo(n)
				}
			case "velocidad":
				if n >= 1 && n <= 20 {
					velocidad(n)
				}
			}
		}
		zurdo(botones)
		velocidad(vel)
		os.Exit(0)
	}()
	runtime.LockOSThread()
	setHook.Call(13, syscall.NewCallback(gancho), 0, 0)
	var m [64]byte
	for {
		if r, _, _ := getMsg.Call(uintptr(unsafe.Pointer(&m[0])), 0, 0, 0); int32(r) <= 0 {
			return
		}
	}
}
