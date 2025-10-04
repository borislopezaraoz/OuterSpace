# Makefile for OuterSpace macOS app
APP_NAME      = OuterSpace

# Source code
CODE_DIR      = Code
SWIFT_DIR     = $(CODE_DIR)/Swift
SWIFT_SOURCES := $(shell find $(SWIFT_DIR) -name '*.swift')
INFO_PLIST    = $(CODE_DIR)/Info.plist
WEB_DIR       = $(CODE_DIR)/Web
WEB_FILES := $(shell find $(WEB_DIR) -type f)

# Build output
BUILD_DIR     = build
APP_BUNDLE    = $(BUILD_DIR)/$(APP_NAME).app
MACOS_DIR     = $(APP_BUNDLE)/Contents/MacOS
EXECUTABLE    = $(MACOS_DIR)/$(APP_NAME)

# User web install dir
APP_INSTALL_DIR  = $(HOME)/$(APP_NAME)
USER_WEB_DIR  = $(APP_INSTALL_DIR)/web
WEB_INSTALLED := $(USER_WEB_DIR)/.web_installed

# Swift compilation flags
SWIFTFLAGS    ?= -Onone -g

# Detect if app is running
IS_RUNNING    = pgrep -x "$(APP_NAME)" >/dev/null

# ===============================================================
# HELPER FUNCTIONS
# ===============================================================

# Timestamped log with milliseconds
define log
	printf "[%s] %s\n" "$$(date '+%H:%M:%S.%3N')" "$1"
endef

# Audible notifications
define say_success
	afplay /System/Library/Sounds/Glass.aiff
endef

define say_fail
	afplay /System/Library/Sounds/Basso.aiff
endef

define say_change
	afplay /System/Library/Sounds/Funk.aiff
endef

# ===============================================================
# USER-FACING TARGETS
# ===============================================================

all: build install-web

build: $(EXECUTABLE)

install-web: $(WEB_INSTALLED)

start: all
	@if $(IS_RUNNING); then \
		$(call log,🟢 $(APP_NAME) is already running.); \
	else \
		$(MAKE) launch-app; \
	fi

restart:
	@$(call log,🔄 Restarting $(APP_NAME)...)
	@if $(IS_RUNNING); then $(MAKE) stop; fi
	@$(MAKE) start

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
	@rm -rf $(APP_INSTALL_DIR)

release: clean
	$(MAKE) SWIFTFLAGS=-O all

watch:
	@command -v entr >/dev/null || { $(call log,❌ entr not found. Install with 'brew install entr'.); exit 1; }
	@$(call log,👀 Watching for Code changes...)
	@find $(CODE_DIR) -type f | entr -c sh -c '\
		$(call log,🛑 Change detected); \
		$(call say_change); \
		if make all; then \
			$(MAKE) restart; \
			$(call say_success); \
		else \
			$(call log,❌ Build failed, app not restarted); \
			$(call say_fail); \
		fi'

# ===============================================================
# INTERNAL TARGETS
# ===============================================================

$(WEB_INSTALLED): $(WEB_FILES)
	@$(call log,🔁 Sync web files started...)
	@mkdir -p "$(USER_WEB_DIR)"
	@rsync -a --exclude='.DS_Store' $(WEB_DIR)/ "$(USER_WEB_DIR)/" && \
		$(call log,✅ Sync web files succeeded) || { $(call log,❌ Sync web files failed); exit 1; }
	@touch $@

copy-info-plist: $(INFO_PLIST)
	@mkdir -p $(APP_BUNDLE)/Contents
	@cp $(INFO_PLIST) $(APP_BUNDLE)/Contents/Info.plist

$(EXECUTABLE): $(SWIFT_SOURCES)
	@$(call log,🔧 Swift compilation started...)
	@mkdir -p $(MACOS_DIR)
	@swiftc $(SWIFTFLAGS) -framework Cocoa -framework WebKit -o $@ $(SWIFT_SOURCES) && \
		$(call log,✅ Swift compilation succeeded) || { $(call log,❌ Swift compilation failed); exit 1; }

launch-app:
	@$(call log,▶️ Launching $(APP_NAME).app...)
	@open --background $(APP_BUNDLE)
	@$(MAKE) status

# ===============================================================
# PHONY
# ===============================================================

.PHONY: all build install-web start restart stop status clean release watch copy-info-plist launch-app
