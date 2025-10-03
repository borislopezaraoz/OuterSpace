# Makefile for OuterSpace macOS app
APP_NAME      = OuterSpace

# Directories
CODE_DIR      = Code
SWIFT_DIR     = $(CODE_DIR)/Swift
WEB_DIR       = $(CODE_DIR)/Web
INFO_PLIST    = $(CODE_DIR)/Info.plist

# Build output
BUILD_DIR     = build
APP_BUNDLE    = $(BUILD_DIR)/$(APP_NAME).app
MACOS_DIR     = $(APP_BUNDLE)/Contents/MacOS
EXECUTABLE    = $(MACOS_DIR)/$(APP_NAME)

# Sentinels
STAMP_BUILD     = $(BUILD_DIR)/.built
WEB_INSTALLED   = $(BUILD_DIR)/.web_installed

# User web install dir
USER_WEB_DIR    = $(HOME)/OuterSpace/web

# Swift compilation flags
SWIFTFLAGS      ?= -Onone -g

# Detect if app is running
IS_RUNNING      = pgrep -x "$(APP_NAME)" >/dev/null

# ===============================================================
# HELPER FUNCTIONS
# ===============================================================

# Timestamped log helper (works inside shell blocks too)
define log
	echo "[$(shell date '+%H:%M:%S')] $1"
endef

# Safe audible notification
define say_msg
	/usr/bin/say "$1"
endef

# ===============================================================
# USER-FACING TARGETS
# ===============================================================

all: build install-web

build: $(STAMP_BUILD)

install-web: $(WEB_INSTALLED)

start:
	@if $(IS_RUNNING); then \
		$(call log,🟢 $(APP_NAME) is already running.); \
	else \
		$(MAKE) launch-app; \
	fi

restart:
	@$(call log,🔄 Restarting $(APP_NAME)...)
	@if $(IS_RUNNING); then $(MAKE) stop; fi
	@$(MAKE) launch-app

stop:
	@if $(IS_RUNNING); then \
		$(call log,🛑 Stopping $(APP_NAME)...); \
		pkill -x "$(APP_NAME)"; \
		while $(IS_RUNNING); do sleep 0.2; done; \
	fi
	@$(MAKE) status

status:
	@if $(IS_RUNNING); then \
		$(call log,🟢 $(APP_NAME) is running.); \
	else \
		$(call log,🔴 $(APP_NAME) is not running.); \
	fi

clean:
	@$(call log,🧹 Cleaning build artifacts...)
	@rm -rf $(BUILD_DIR)

release: clean
	$(MAKE) SWIFTFLAGS=-O all

# ===============================================================
# WATCH TARGET
# ===============================================================

watch:
	@command -v entr >/dev/null || { $(call log,❌ entr not found. Install with 'brew install entr'.); exit 1; }
	@$(call log,👀 Watching source directories for changes...)
	@find $(SWIFT_DIR) $(WEB_DIR) -type f | entr -d sh -c '\
		if make all; then \
			$(call say_msg,"Build passed"); \
			make restart; \
		else \
			$(call log,❌ Build failed. App not restarted.); \
			$(call say_msg,"Build failed"); \
		fi'

# ===============================================================
# INTERNAL TARGETS
# ===============================================================

# Copy Info.plist into app bundle
copy-info-plist: $(INFO_PLIST)
	@mkdir -p $(APP_BUNDLE)/Contents
	@cp $(INFO_PLIST) $(APP_BUNDLE)/Contents/Info.plist

# Build app
$(STAMP_BUILD): $(EXECUTABLE) copy-info-plist
	@$(call log,✅ Build successful.)
	@touch $@

$(EXECUTABLE):
	@$(call log,🔧 Compiling Swift sources...)
	@mkdir -p $(MACOS_DIR)
	@swiftc $(SWIFTFLAGS) -framework Cocoa -framework WebKit -o $@ $(shell find $(SWIFT_DIR) -name '*.swift') && \
		$(call log,✅ Compilation succeeded.) || { $(call log,❌ Compilation failed.); exit 1; }

# Sync web files
$(WEB_INSTALLED):
	@$(call log,🔁 Syncing web files to $(USER_WEB_DIR)...)
	@mkdir -p "$(USER_WEB_DIR)"
	@rsync -a --exclude='.DS_Store' $(WEB_DIR)/ "$(USER_WEB_DIR)/"
	@touch $@

# Launch app bundle
launch-app: all
	@$(call log,▶️ Launching $(APP_NAME).app...)
	@open --background $(APP_BUNDLE)
	@$(MAKE) status

# Logs
log-stream:
	@$(call log,📜 Streaming $(APP_NAME) logs...)
	@log stream --predicate 'subsystem == "$(APP_NAME)"' --info --style compact

log-last-hour:
	@$(call log,📜 Showing last hour of $(APP_NAME) logs...)
	@log show --predicate 'subsystem == "$(APP_NAME)"' --info --style compact --last 1h

# ===============================================================
# PHONY
# ===============================================================

.PHONY: all build install-web start restart run stop status clean release watch copy-info-plist launch-app log-stream log-last-hour
