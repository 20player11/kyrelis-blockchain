package main

import (
	"fmt"
	"os"
	"os/exec"
	"syscall"
)

func newManagedNodeCommand(binary string, args []string) (*exec.Cmd, error) {
	cmd := exec.Command(binary, args...)
	cmd.SysProcAttr = &syscall.SysProcAttr{CreationFlags: syscall.CREATE_NEW_PROCESS_GROUP}
	return cmd, nil
}

func stopManagedNodeProcess(process *os.Process) error {
	const ctrlBreakEvent = 1
	send := syscall.NewLazyDLL("kernel32.dll").NewProc("GenerateConsoleCtrlEvent")
	result, _, err := send.Call(ctrlBreakEvent, uintptr(process.Pid))
	if result == 0 {
		return fmt.Errorf("send CTRL_BREAK to managed node: %w", err)
	}
	return nil
}
