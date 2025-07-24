# Makefile for building and running the AerospaceHUD macOS app on macOS
#
# User-facing targets:
#   make / make all     → Builds the app (only if needed)
#   make start          → Starts the .app bundle if not already running
#   make restart        → Restarts the app if something changed
#   make run            → Stops app and runs the binary (shows logs)
#   make stop           → Stops the app
#   make status         → Shows whether the app is running
#   make clean          → Deletes build artifacts
#
# Internals:
#   Uses .built and .last_restart timestamps to track changes

APP_NAME       = AerospaceHUD

SRC            := $(shell find . -name '*.swift')
WEB_DIR        = web
WEB            := $(shell find $(WEB_DIR) -type f)
BUILD_DIR      = build
APP            = $(BUILD_DIR)/$(APP_NAME).app
MACOS          = $(APP)/Contents/MacOS
RESOURCES      = $(APP)/Contents/Resources
EXECUTABLE     = $(MACOS)/$(APP_NAME)

STAMP          = $(BUILD_DIR)/.built
LAST_RESTART   = $(BUILD_DIR)/.last_restart

IS_RUNNING     = pgrep -x "$(APP_NAME)" >/dev/null

WATCH_FILES    := $(SRC) Info.plist $(WEB)

# 🧑‍💻 USER-FACING COMMANDS ------------------------

# Default: build if needed
all: $(STAMP)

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
		killall $(APP_NAME); \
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

# Clean build artifacts
clean:
	@echo "🧹 Cleaning..."
	@rm -rf $(BUILD_DIR)

# Watch source files and restart on changes
watch:
	@echo "👀 Watching source files for changes..."
	@printf '%s\n' $(WATCH_FILES) | entr $(MAKE) restart

# 🛠 INTERNAL TARGETS -----------------------------

# Build app and resources
$(STAMP): $(EXECUTABLE) Info.plist $(WEB)
	@mkdir -p $(RESOURCES)
	@cp -u Info.plist $(APP)/Contents/Info.plist
	@rsync -a --update --exclude='.DS_Store' $(WEB_DIR)/ $(RESOURCES)/
	@touch $@

# Compile Swift sources
$(EXECUTABLE): $(SRC)
	@echo "🔧 Compiling Swift sources..."
	@mkdir -p $(MACOS)
	@swiftc -framework Cocoa -framework WebKit -o $@ $^ && \
	  echo "✅ Build complete." || { echo "❌ Build failed."; exit 1; }

# Restart only when the app was rebuilt
$(LAST_RESTART): $(STAMP)
	@echo "🔄 Changes detected. Restarting $(APP_NAME)..."
	@$(MAKE) stop
	@open $(APP)
	@touch $@
	@$(MAKE) status

# Start the .app bundle (GUI mode)
launch-app:
	@echo "▶️ Launching $(APP_NAME).app..."
	@open $(APP)
	@$(MAKE) status

.PHONY: all start restart run stop status clean launch-app watch
