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

SWIFTFLAGS      ?= -Onone -g

# ===============================================================
# HELPER FUNCTIONS
# ===============================================================

# Timestamped log helper (works in normal recipes and sh -c)
define log
	echo "[$(shell date '+%H:%M:%S')] $1"
endef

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
	@if $(IS_RUNNING); then \
		$(call log,🟢 $(APP_NAME) is already running.); \
	else \
		$(MAKE) launch-app; \
	fi

# Rebuild app (if needed) and restart
restart: build install-web
	@$(call log,🔄 Restarting $(APP_NAME) after successful build...)
	@if $(IS_RUNNING); then \
		$(MAKE) stop; \
	fi
	$(MAKE) launch-app

# Stop app and run binary directly (with logs)
run: all
	$(MAKE) stop
	@$(call log,🚀 Running $(APP_NAME) binary directly (logs visible in terminal)...)
	@$(EXECUTABLE)

# Stop the app if running
stop:
	@if $(IS_RUNNING); then \
		$(call log,🛑 Stopping $(APP_NAME)...); \
		pkill -x "$(APP_NAME)"; \
		while $(IS_RUNNING); do sleep 0.2; done; \
	fi
	$(MAKE) status

# Show running status
status:
	@if $(IS_RUNNING); then \
		$(call log,🟢 $(APP_NAME) is running.); \
	else \
		$(call log,🔴 $(APP_NAME) is not running.); \
	fi

# Clean build artifacts and sentinels
clean:
	@$(call log,🧹 Cleaning build artifacts...)
	@rm -rf $(BUILD_DIR)

# Build in release mode (clean first)
release: clean
	$(MAKE) SWIFTFLAGS=-O all

# Watch source directories and restart after successful build
watch:
	@command -v entr >/dev/null || { $(call log,❌ entr not found. Install with 'brew install entr'.); exit 1; }
	@$(call log,👀 Watching source directories for changes...)
	@find $(SWIFT_DIR) $(WEB_DIR) -type f | entr -d sh -c '\
		$(call log,👀 Change detected. Building...); \
		if make build install-web; then \
			$(call log,✅ Build passed. Restarting app...); \
			say "Build passed"; \
			make restart; \
		else \
			$(call log,❌ Build failed. App not restarted.); \
			say "Build failed"; \
		fi'

# ===============================================================
# INTERNAL TARGETS
# ===============================================================

# Build app and mark as built
$(STAMP_BUILD): $(EXECUTABLE) copy-info-plist
	@$(call log,✅ Build successful.)
	@touch $@

# Copy only Info.plist into the app bundle
copy-info-plist: $(INFO_PLIST)
	@mkdir -p $(APP_BUNDLE)/Contents
	@cp $(INFO_PLIST) $(APP_BUNDLE)/Contents/Info.plist

# Sync web files to the user's home directory
$(WEB_INSTALLED): $(WEB_FILES)
	@$(call log,🔁 Syncing web files to $(USER_WEB_DIR)...)
	@mkdir -p "$(USER_WEB_DIR)"
	@rsync -a --exclude='.DS_Store' $(WEB_DIR)/ "$(USER_WEB_DIR)/"
	@touch $@

# Compile Swift sources into app bundle
$(EXECUTABLE): $(SWIFT_SOURCES)
	@$(call log,🔧 Compiling Swift sources...)
	@mkdir -p $(MACOS_DIR)
	@swiftc $(SWIFTFLAGS) -framework Cocoa -framework WebKit -o $@ $^ && \
		$(call log,✅ Compilation succeeded.) || { $(call log,❌ Compilation failed. Build aborted.); exit 1; }

# Start the .app bundle (GUI mode)
launch-app:
	@$(call log,▶️ Launching $(APP_NAME).app...)
	@open --background $(APP_BUNDLE)
	$(MAKE) status

# Stream OuterSpace log live
log-stream:
	@$(call log,📜 Streaming $(APP_NAME) logs...)
	@log stream --predicate 'subsystem == "$(APP_NAME)"' --info --style compact

# Last hour log
log-last-hour:
	@$(call log,📜 Showing last hour of $(APP_NAME) logs...)
	@log show --predicate 'subsystem == "$(APP_NAME)"' --info --style compact --last 1h

.PHONY: all build install-web start restart run stop status clean release launch-app copy-info-plist log-stream log-last-hour watch
