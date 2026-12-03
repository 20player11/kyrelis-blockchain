//go:build !windows

package main

import (
	"errors"
	"os"
	"os/exec"
)

var errManagedNodeUnsupported = errors.New("managed node control is only supported on Windows; use this operator to observe an existing node")

func newManagedNodeCommand(string, []string) (*exec.Cmd, error) {
	return nil, errManagedNodeUnsupported
}

func stopManagedNodeProcess(*os.Process) error {
	return errManagedNodeUnsupported
}
