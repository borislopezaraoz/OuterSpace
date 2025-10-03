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

# User web install dir
USER_WEB_DIR  = $(HOME)/OuterSpace/web

# Swift compilation flags
SWIFTFLAGS    ?= -Onone -g

# Detect if app is running
IS_RUNNING    = pgrep -x "$(APP_NAME)" >/dev/null

# ===============================================================
# HELPER FUNCTIONS
# ===============================================================

define log
	echo "[$(shell date '+%H:%M:%S')] $1"
endef

define say_msg
	/usr/bin/say "$1"
endef

# ===============================================================
# USER-FACING TARGETS
# ===============================================================

all: build install-web

build: $(EXECUTABLE) copy-info-plist
	@$(call log,✅ Build finished)

install-web:
	@$(call log,🔁 Syncing web files to $(USER_WEB_DIR)...)
	@mkdir -p "$(USER_WEB_DIR)"
	@rsync -a --exclude='.DS_Store' $(WEB_DIR)/ "$(USER_WEB_DIR)/"

start: all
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

watch:
	@command -v entr >/dev/null || { $(call log,❌ entr not found. Install with 'brew install entr'.); exit 1; }
	@$(call log,👀 Watching for Code changes...)
	@find $(CODE_DIR) -type f | entr -d sh -c '\
		$(call log,🛑 Change detected); \
		$(call say_msg,"Change detected"); \
		if make restart; then \
			$(call say_msg,"App restarted"); \
		else \
			$(call say_msg,"Error"); \
		fi'

# ===============================================================
# INTERNAL TARGETS
# ===============================================================

copy-info-plist: $(INFO_PLIST)
	@mkdir -p $(APP_BUNDLE)/Contents
	@cp $(INFO_PLIST) $(APP_BUNDLE)/Contents/Info.plist

$(EXECUTABLE):
	@$(call log,🔧 Compiling Swift sources...)
	@mkdir -p $(MACOS_DIR)
	@swiftc $(SWIFTFLAGS) -framework Cocoa -framework WebKit -o $@ $(shell find $(SWIFT_DIR) -name '*.swift') && \
		$(call log,✅ Compilation succeeded.) || { $(call log,❌ Compilation failed.); exit 1; }

launch-app: all
	@$(call log,▶️ Launching $(APP_NAME).app...)
	@open --background $(APP_BUNDLE)
	@$(MAKE) status

# ===============================================================
# PHONY
# ===============================================================

.PHONY: all build install-web start restart stop status clean release watch copy-info-plist launch-app
