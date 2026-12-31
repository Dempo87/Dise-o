package main

// prohibida dice si una combinación permitiría salir de la aplicación.
func prohibida(vk uint32, alt, ctrl, shift bool) bool {
	switch vk {
	case 0x5B, 0x5C, 0x5D: // teclas Windows y menú
		return true
	case 0x09, 0x1B, 0x20, 0x73: // Tab, Esc, Espacio, F4
		if alt {
			return true
		}
		return vk == 0x1B && ctrl // Ctrl+Esc y Ctrl+Mayús+Esc
	case 0x7A: // F11
		return true
	case 0xAA, 0xAC, 0xB4, 0xB5, 0xB6, 0xB7: // teclas de buscar, web, correo, medios y programas
		return true
	}
	return false
}
