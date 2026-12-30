package main

import "testing"

func TestProhibida(t *testing.T) {
	casos := []struct {
		n                string
		vk               uint32
		alt, ctrl, shift bool
		q                bool
	}{
		{"Windows izquierda", 0x5B, false, false, false, true}, {"Windows derecha", 0x5C, false, false, false, true},
		{"Alt+Tab", 0x09, true, false, false, true}, {"Tab sola", 0x09, false, false, false, false},
		{"Alt+F4", 0x73, true, false, false, true}, {"Alt+Esc", 0x1B, true, false, false, true},
		{"Ctrl+Esc", 0x1B, false, true, false, true}, {"Ctrl+Mayús+Esc", 0x1B, false, true, true, true},
		{"Esc sola", 0x1B, false, false, false, false}, {"Alt+Espacio", 0x20, true, false, false, true},
		{"Espacio", 0x20, false, false, false, false}, {"Ctrl+Z", 0x5A, false, true, false, false},
		{"Ctrl+Mayús+Z", 0x5A, false, true, true, false}, {"Letra A", 0x41, false, false, false, false}, {"F11", 0x7A, false, false, false, true},
	}
	for _, c := range casos {
		if prohibida(c.vk, c.alt, c.ctrl, c.shift) != c.q {
			t.Errorf("%s: esperaba %v", c.n, c.q)
		}
	}
}
