# Makefile for building and running OuterSpace macOS app
#
# User-facing targets:
#   make / make all     → Builds the app (only if needed)
#   make start          → Starts the .app bundle if not already running
#   make restart        → Restarts the app if something changed
#   make run            → Stops app and runs the binary (shows logs)
#   make stop           → Stops the app
#   make status         → Shows whether the app is running
#   make clean          → Deletes build artifacts
#   make release        → Builds the app in release mode (-O)

APP_NAME       = OuterSpace

SRC            := $(shell find Sources -name '*.swift')
WEB_DIR        = Sources/web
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

SWIFTFLAGS ?= -Onone -g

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

# Clean build artifacts
clean:
	@echo "🧹 Cleaning..."
	@rm -rf $(BUILD_DIR)

# Build in release mode
release: clean
	@$(MAKE) SWIFTFLAGS=-O all

# Watch source files and restart on changes
watch:
	@command -v entr >/dev/null || { echo "❌ entr not found. Install with 'brew install entr'."; exit 1; }
	@echo "👀 Watching source files for changes..."
	@printf '%s\n' $(WATCH_FILES) | entr $(MAKE) restart

# 🛠 INTERNAL TARGETS -----------------------------

# Build app and resources
$(STAMP): $(EXECUTABLE) copy-resources
	@touch $@

copy-resources: Info.plist $(WEB)
	@mkdir -p $(RESOURCES)
	@cp Info.plist $(APP)/Contents/Info.plist
	@mkdir -p $(RESOURCES)/web
	@rsync -a --update --exclude='.DS_Store' $(WEB_DIR)/ $(RESOURCES)/web/
	# TODO run esbuild
	esbuild $(WEB_DIR)/OuterSpace3/main/app.js --bundle --outfile=$(WEB_DIR)/OuterSpace3/main/app.bundle.js --format=iife --sourcemap

# Compile Swift sources
$(EXECUTABLE): $(SRC)
	@echo "🔧 Compiling Swift sources..."
	@mkdir -p $(MACOS)
	@swiftc $(SWIFTFLAGS) -framework Cocoa -framework WebKit -o $@ $^ && \
	  echo "✅ Build complete." || { echo "❌ Build failed."; exit 1; }

# Restart only when sources or resources changed
$(LAST_RESTART): $(SRC) Info.plist $(WEB)
	@$(MAKE) all
	@if [ ! -f $@ ] || [ $(SRC) -nt $@ ] || [ Info.plist -nt $@ ] || [ $(WEB) -nt $@ ]; then \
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

.PHONY: all start restart run stop status clean release launch-app watch copy-resources
