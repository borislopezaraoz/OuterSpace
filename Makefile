# Minimal Makefile for OuterSpace development

EXECUTABLE = ./.build/debug/OuterSpace
SRC := $(shell find Sources -name '*.swift')
TEST_SRC := $(shell find Tests -name '*.swift')
TEST_MARKER = .test-passed

# Default: build if needed
all: $(EXECUTABLE)

# Build and run (faster than swift run)
run: $(EXECUTABLE)
	@$(EXECUTABLE)

# Run tests only when test or source code changes
test: $(TEST_MARKER)

$(TEST_MARKER): $(SRC) $(TEST_SRC) Package.swift
	@swift test
	@touch $(TEST_MARKER)

# Clean build artifacts
clean:
	@swift package clean
	@rm -f $(TEST_MARKER)

# Build only when sources change
$(EXECUTABLE): $(SRC) Package.swift
	@swift build

.PHONY: all run test clean