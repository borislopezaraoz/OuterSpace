# Minimal Makefile for OuterSpace development

EXECUTABLE = ./.build/debug/OuterSpace
SRC := $(shell find Sources -name '*.swift')

# Default: build if needed
all: $(EXECUTABLE)

# Build and run (faster than swift run)
run: $(EXECUTABLE)
	@$(EXECUTABLE)

# Clean build artifacts
clean:
	@swift package clean

# Build only when sources change
$(EXECUTABLE): $(SRC) Package.swift
	@swift build

.PHONY: all run clean