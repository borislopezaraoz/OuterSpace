# Makefile for building and running OuterSpace macOS app
#
# User-facing targets:
#   make / make all     → Builds the app AND syncs web files to ~/OuterSpace/web
#   make build          → Builds the app only
#   make install-web    → Syncs web files to ~/OuterSpace/web only
#   make start          → Starts the .app bundle if not already running
#   make restart        → Restarts the app if something changed
#   make run            → Builds+installs, stops the app if running, then runs the binary (shows logs)
#   make stop           → Stops the app
#   make status         → Shows whether the app is running
#   make clean          → Deletes build artifacts and sentinels
#   make release        → Cleans and builds the app in release mode (-O)

APP_NAME       = OuterSpace

SRC            := $(shell find Sources -name '*.swift')
WEB_DIR        = Sources/web
WEB            := $(shell find $(WEB_DIR) -type f)
BUILD_DIR      = build
APP            = $(BUILD_DIR)/$(APP_NAME).app
MACOS          = $(APP)/Contents/MacOS
RESOURCES      = $(APP)/Contents/Resources
EXECUTABLE     = $(MACOS)/$(APP_NAME)

# sentinel files
STAMP          = $(BUILD_DIR)/.built                 # app build sentinel
WEB_INSTALLED  = $(BUILD_DIR)/.web_installed         # web-install sentinel
LAST_RESTART   = $(BUILD_DIR)/.last_restart

# where to install web files for runtime
USER_WEB_DIR   = $(HOME)/OuterSpace/web

IS_RUNNING     = pgrep -x "$(APP_NAME)" >/dev/null

WATCH_FILES    := $(SRC) Info.plist $(WEB)

SWIFTFLAGS ?= -Onone -g

# 🧑‍💻 USER-FACING COMMANDS ------------------------

# Default: build app and sync web files (install)
all: $(STAMP) $(WEB_INSTALLED)

# Explicit build-only target (compiles the app and copies app resources)
build: $(STAMP)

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
		while $(IS_RUNNING); do \
			sleep 0.2; \
		done; \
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

# 🛠 INTERNAL TARGETS -----------------------------

# Build app and install app resources (Info.plist etc.)
# $(STAMP) touched only when build + resource copy succeeded.
$(STAMP): $(EXECUTABLE) copy-resources
	@touch $@

# Copy only the app resources into the .app bundle (no longer copies web -> user home)
copy-resources: Info.plist
	@mkdir -p $(RESOURCES)
	@cp Info.plist $(APP)/Contents/Info.plist

# New: sync web files directly to the user's home dir (installation step).
# This replaces the previous behavior of copying web into the app bundle and
# letting the app copy to the user's home at runtime.
$(WEB_INSTALLED): $(WEB)
	@echo "🔁 Syncing web files to $(USER_WEB_DIR)..."
	@mkdir -p "$(USER_WEB_DIR)"
	# Bundle web assets (esbuild), then sync them to the user's web directory.
	# Keep unrelated folders in $(USER_WEB_DIR) untouched by not using --delete.
	@rsync -a --exclude='.DS_Store' $(WEB_DIR)/ "$(USER_WEB_DIR)/"
	@esbuild $(USER_WEB_DIR)/OuterSpace3/main/app.js --bundle --outfile=$(USER_WEB_DIR)/OuterSpace3/main/app.bundle.js --format=iife --sourcemap || true
	@touch $@

# Compile Swift sources
$(EXECUTABLE): $(SRC)
	@echo "🔧 Compiling Swift sources..."
	@mkdir -p $(MACOS)
	@swiftc $(SWIFTFLAGS) -framework Cocoa -framework WebKit -o $@ $^ && \
	  echo "✅ Build complete." || { echo "❌ Build failed."; exit 1; }

# Restart only when build or web-install changed.
# Depend on the two sentinels so the check is simple and robust.
$(LAST_RESTART): $(STAMP) $(WEB_INSTALLED)
	@$(MAKE) all
	@if [ ! -f $@ ] || [ $(STAMP) -nt $@ ] || [ $(WEB_INSTALLED) -nt $@ ]; then \
		echo "🔄 Changes detected. Restarting $(APP_NAME)..."; \
		if $(IS_RUNNING); then \
			$(MAKE) stop; \
		fi; \
		open $(APP); \
		touch $@; \
		$(MAKE) status; \
	fi

# Start the .app bundle (GUI mode)
launch-app:
	@echo "▶️ Launching $(APP_NAME).app..."
	@open $(APP)
	@$(MAKE) status

.PHONY: all build start restart run stop status clean release launch-app watch copy-resources install-web
