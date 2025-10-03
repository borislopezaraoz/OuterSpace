# Makefile for building and running OuterSpace macOS app
#
# User-facing targets:
#   make / make all       → Builds the app AND syncs web files to ~/OuterSpace/web
#   make build            → Builds the app only
#   make install-web      → Syncs web files to ~/OuterSpace/web only
#   make start            → Starts the .app bundle if not already running
#   make restart          → Rebuilds (if needed) and restarts app
#   make run              → Builds+installs, stops app, runs binary (with logs)
#   make stop             → Stops the app
#   make status           → Shows whether the app is running
#   make clean            → Deletes build artifacts
#   make release          → Cleans and builds the app in release mode (-O)

APP_NAME        = OuterSpace

# Code paths
CODE_DIR        = Code
SWIFT_DIR       = $(CODE_DIR)/Swift
WEB_DIR         = $(CODE_DIR)/Web
INFO_PLIST      = $(CODE_DIR)/Info.plist
SWIFT_SOURCES   := $(shell find $(SWIFT_DIR) -name '*.swift')
WEB_FILES       := $(shell find $(WEB_DIR) -type f)

# Build output
BUILD_DIR       = build
APP_BUNDLE      = $(BUILD_DIR)/$(APP_NAME).app
MACOS_DIR       = $(APP_BUNDLE)/Contents/MacOS
RESOURCES_DIR   = $(APP_BUNDLE)/Contents/Resources
EXECUTABLE      = $(MACOS_DIR)/$(APP_NAME)

# Sentinel files
STAMP_BUILD     = $(BUILD_DIR)/.built
WEB_INSTALLED   = $(BUILD_DIR)/.web_installed

# Where to install web files for runtime
USER_WEB_DIR    = $(HOME)/OuterSpace/web

IS_RUNNING      = pgrep -x "$(APP_NAME)" >/dev/null

WATCH_FILES     := $(SWIFT_SOURCES) $(INFO_PLIST) $(WEB_FILES)

SWIFTFLAGS      ?= -Onone -g

# ===============================================================
# USER-FACING COMMANDS
# ===============================================================

# Default: build app and sync web files
all: build install-web

# Build app only
build: $(STAMP_BUILD)

# Sync web files only
install-web: $(WEB_INSTALLED)

# Build and start the app if not running
start: all
	@$(IS_RUNNING) && echo "🟢 $(APP_NAME) is already running." || $(MAKE) launch-app

# Rebuild app (if needed) and restart
restart: build install-web
	@echo "🔄 Restarting $(APP_NAME) after successful build..."
	@if $(IS_RUNNING); then \
		$(MAKE) stop; \
	fi
	$(MAKE) launch-app

# Stop app and run binary directly (with logs)
run: all
	@$(MAKE) stop
	@echo "🚀 Running $(APP_NAME) binary directly (logs visible in terminal)..."
	@$(EXECUTABLE)

# Stop the app if running
stop:
	@if $(IS_RUNNING); then \
		echo "🛑 Stopping $(APP_NAME)..."; \
		pkill -x "$(APP_NAME)"; \
		while $(IS_RUNNING); do sleep 0.2; done; \
	fi
	@$(MAKE) status

# Show running status
status:
	@if $(IS_RUNNING); then \
		echo "🟢 $(APP_NAME) is running."; \
	else \
		echo "🔴 $(APP_NAME) is not running."; \
	fi

# Clean build artifacts and sentinels
clean:
	@echo "🧹 Cleaning build artifacts..."
	@rm -rf $(BUILD_DIR)

# Build in release mode (clean first)
release: clean
	@$(MAKE) SWIFTFLAGS=-O all

# Watch source files and restart after successful build
watch:
	@command -v entr >/dev/null || { echo "❌ entr not found. Install with 'brew install entr'."; exit 1; }
	@echo "👀 Watching source files for changes..."
	@printf '%s\n' $(WATCH_FILES) | entr -c $(MAKE) restart

# ===============================================================
# INTERNAL TARGETS
# ===============================================================

# Build app and mark as built
$(STAMP_BUILD): $(EXECUTABLE) copy-info-plist
	@echo "✅ Build successful."
	@touch $@

# Copy only Info.plist into the app bundle
copy-info-plist: $(INFO_PLIST)
	@mkdir -p $(APP_BUNDLE)/Contents
	@cp $(INFO_PLIST) $(APP_BUNDLE)/Contents/Info.plist

# Sync web files to the user's home directory
$(WEB_INSTALLED): $(WEB_FILES)
	@echo "🔁 Syncing web files to $(USER_WEB_DIR)..."
	@mkdir -p "$(USER_WEB_DIR)"
	@rsync -a --exclude='.DS_Store' $(WEB_DIR)/ "$(USER_WEB_DIR)/"
	@touch $@

# Compile Swift sources into app bundle
$(EXECUTABLE): $(SWIFT_SOURCES)
	@echo "🔧 Compiling Swift sources..."
	@mkdir -p $(MACOS_DIR)
	@swiftc $(SWIFTFLAGS) -framework Cocoa -framework WebKit -o $@ $^ && \
	  echo "✅ Compilation succeeded." || { echo "❌ Compilation failed. Build aborted."; exit 1; }

# Start the .app bundle (GUI mode)
launch-app:
	@echo "▶️ Launching $(APP_NAME).app..."
	@open $(APP_BUNDLE)
	@$(MAKE) status

# Stream OuterSpace log live
log-stream:
	@echo "📜 Streaming $(APP_NAME) logs..."
	@log stream --predicate 'subsystem == "$(APP_NAME)"' --info --style compact

# Last hour log
log-last-hour:
	@echo "📜 Showing last hour of $(APP_NAME) logs..."
	@log show --predicate 'subsystem == "$(APP_NAME)"' --info --style compact --last 1h

.PHONY: all build install-web start restart run stop status clean release launch-app copy-info-plist log-stream log-last-hour watch
