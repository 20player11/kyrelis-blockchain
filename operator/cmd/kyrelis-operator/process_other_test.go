//go:build !windows

package main

import (
	"errors"
	"testing"
)

func TestManagedNodeStartOnUnsupportedPlatform(t *testing.T) {
	r := &runner{}
	err := r.begin("start", "")
	if !errors.Is(err, errManagedNodeUnsupported) {
		t.Fatalf("start error = %v; want unsupported platform error", err)
	}
	if r.running || r.cmd != nil {
		t.Fatal("unsupported start must not leave the runner active")
	}
}
