# Makefile for building and running OuterSpace macOS app
#
# User-facing targets:
#   make / make all       → Builds the app AND syncs web files to ~/OuterSpace/web
#   make build            → Builds the app only
#   make install-web      → Syncs web files to ~/OuterSpace/web only
#   make start            → Starts the .app bundle if not already running
#   make restart          → Restarts the app if something changed
#   make run              → Builds+installs, stops the app if running, then runs the binary (shows logs)
#   make stop             → Stops the app
#   make status           → Shows whether the app is running
#   make clean            → Deletes build artifacts and sentinels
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
LAST_RESTART    = $(BUILD_DIR)/.last_restart

# Where to install web files for runtime
USER_WEB_DIR    = $(HOME)/OuterSpace/web

IS_RUNNING      = pgrep -x "$(APP_NAME)" >/dev/null

WATCH_FILES     := $(SWIFT_SOURCES) $(INFO_PLIST) $(WEB_FILES)

SWIFTFLAGS      ?= -Onone -g

# USER-FACING COMMANDS

# Default: build app and sync web files (install)
all: build install-web

# Explicit build-only target
build: $(STAMP_BUILD)

# Build and start the app if not already running
start: all
	@$(IS_RUNNING) && echo "🟢 $(APP_NAME) is already running." || $(MAKE) launch-app

# Restart only if something changed
restart: $(LAST_RESTART)

# Stop app and run binary directly (with logs)
run: all
	@$(MAKE) stop
	@echo "🚀 Running $(APP_NAME) binary..."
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
	@if $(IS_RUNNING); then echo "🟢 $(APP_NAME) is running."; \
	else echo "🔴 $(APP_NAME) is not running."; fi

# Clean build artifacts and sentinels
clean:
	@echo "🧹 Cleaning..."
	@rm -rf $(BUILD_DIR)

# Build in release mode (clean first)
release: clean
	@$(MAKE) SWIFTFLAGS=-O all

# Watch source files and restart on changes
watch:
	@command -v entr >/dev/null || { echo "❌ entr not found. Install with 'brew install entr'."; exit 1; }
	@echo "👀 Watching source files for changes..."
	@printf '%s\n' $(WATCH_FILES) | entr $(MAKE) restart

# INTERNAL TARGETS

# Build app and install app resources (Info.plist etc.)
$(STAMP_BUILD): $(EXECUTABLE) copy-info-plist
	@touch $@

# Copy only Info.plist into the app bundle
copy-info-plist: $(INFO_PLIST)
	@mkdir -p $(APP_BUNDLE)/Contents
	@cp $(INFO_PLIST) $(APP_BUNDLE)/Contents/Info.plist

# Sync web files to the user's home directory
install-web: $(WEB_INSTALLED)

$(WEB_INSTALLED): $(WEB_FILES)
	@echo "🔁 Syncing web files to $(USER_WEB_DIR)..."
	@mkdir -p "$(USER_WEB_DIR)"
	# Sync files, keeping unrelated folders untouched
	@rsync -a --exclude='.DS_Store' $(WEB_DIR)/ "$(USER_WEB_DIR)/"
	@touch $@

# Compile Swift sources
$(EXECUTABLE): $(SWIFT_SOURCES)
	@echo "🔧 Compiling Swift sources..."
	@mkdir -p $(MACOS_DIR)
	@swiftc $(SWIFTFLAGS) -framework Cocoa -framework WebKit -o $@ $^ && \
	  echo "✅ Build complete." || { echo "❌ Build failed."; exit 1; }

# Restart only when build or web-install changed
$(LAST_RESTART): $(STAMP_BUILD) $(WEB_INSTALLED)
	@$(MAKE) all
	@if [ ! -f $@ ] || [ $(STAMP_BUILD) -nt $@ ] || [ $(WEB_INSTALLED) -nt $@ ]; then \
		echo "🔄 Changes detected. Restarting $(APP_NAME)..."; \
		if $(IS_RUNNING); then $(MAKE) stop; fi; \
		open $(APP_BUNDLE); \
		touch $@; \
		$(MAKE) status; \
	fi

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
	@echo "📜 Streaming $(APP_NAME) logs..."
	@log show --predicate 'subsystem == "$(APP_NAME)"' --info --style compact --last 1h

.PHONY: all build install-web start restart run stop status clean release launch-app copy-info-plist log-stream log-last-hour
