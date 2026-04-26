#!/bin/bash

# ============================================================================
# WealthFlow API setup script for macOS/Linux
# - Installs Node.js if missing
# - Installs MongoDB Community Server if missing
# - Starts MongoDB
# - Installs npm dependencies
# - Starts the Node.js server
# - Writes failures to error.log with timestamp, step, and message
# ============================================================================

set -Eeuo pipefail

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
LOG_FILE="$PROJECT_DIR/error.log"
CURRENT_STEP="Initialize setup"

log_error() {
  local step="${1:-Unknown step}"
  local message="${2:-Unknown error}"
  printf '[%s] STEP: %s | ERROR: %s\n' "$(date '+%Y-%m-%d %H:%M:%S %Z')" "$step" "$message" >> "$LOG_FILE"
  printf '\nERROR: %s\nDetails were written to %s\n' "$message" "$LOG_FILE" >&2
}

on_error() {
  local exit_code=$?
  local line_number=${1:-unknown}
  local command=${2:-unknown}
  log_error "$CURRENT_STEP" "Command failed at line $line_number with exit code $exit_code: $command"
  exit "$exit_code"
}

trap 'on_error "$LINENO" "$BASH_COMMAND"' ERR

run_step() {
  CURRENT_STEP="$1"
  shift
  "$@"
}

require_supported_os() {
  local os_name
  os_name="$(uname -s)"

  if [[ "$os_name" != "Darwin" && "$os_name" != "Linux" ]]; then
    log_error "$CURRENT_STEP" "Unsupported operating system: $os_name. This script supports macOS and Linux."
    exit 1
  fi
}

install_linux_homebrew_prerequisites() {
  if [[ "$(uname -s)" != "Linux" ]]; then
    return 0
  fi

  if ! command -v apt-get >/dev/null 2>&1; then
    log_error "$CURRENT_STEP" "Homebrew is missing. Automatic Homebrew prerequisite installation is only supported on Debian/Ubuntu Linux systems with apt-get."
    exit 1
  fi

  echo "Installing Linux prerequisites for Homebrew..."
  echo "You may be prompted for your sudo password."
  sudo apt-get update
  sudo apt-get install -y build-essential procps curl file git
}

install_homebrew_if_missing() {
  CURRENT_STEP="Check Homebrew"
  if command -v brew >/dev/null 2>&1; then
    echo "Homebrew is already installed: $(brew --version | head -n 1)"
    return 0
  fi

  echo "Homebrew was not found. Installing Homebrew..."
  echo "You may be prompted for your system password."
  install_linux_homebrew_prerequisites
  /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

  if [[ -x /opt/homebrew/bin/brew ]]; then
    eval "$(/opt/homebrew/bin/brew shellenv)"
  elif [[ -x /usr/local/bin/brew ]]; then
    eval "$(/usr/local/bin/brew shellenv)"
  elif [[ -x /home/linuxbrew/.linuxbrew/bin/brew ]]; then
    eval "$(/home/linuxbrew/.linuxbrew/bin/brew shellenv)"
  fi

  if ! command -v brew >/dev/null 2>&1; then
    log_error "$CURRENT_STEP" "Homebrew installation completed, but brew is not available in PATH. Restart the terminal and run this script again."
    exit 1
  fi
}

check_node() {
  CURRENT_STEP="Check Node.js"
  echo "[1/5] Checking Node.js..."

  if command -v node >/dev/null 2>&1; then
    echo "Node.js is already installed: $(node --version)"
    return 0
  fi

  echo "Node.js was not found. Installing Node.js with Homebrew..."
  install_homebrew_if_missing
  brew install node

  if ! command -v node >/dev/null 2>&1; then
    log_error "$CURRENT_STEP" "Node.js installation completed, but node is still not available in PATH. Restart the terminal and run this script again."
    exit 1
  fi

  echo "Node.js installed successfully: $(node --version)"
}

check_mongodb() {
  CURRENT_STEP="Check MongoDB"
  echo
  echo "[2/5] Checking MongoDB..."

  if command -v mongod >/dev/null 2>&1; then
    echo "MongoDB is already installed: $(mongod --version | awk '/db version/ {print $3; exit}')"
    return 0
  fi

  echo "MongoDB was not found. Installing MongoDB Community Server with Homebrew..."
  install_homebrew_if_missing
  brew tap mongodb/brew
  brew install mongodb-community

  if ! command -v mongod >/dev/null 2>&1; then
    log_error "$CURRENT_STEP" "MongoDB installation completed, but mongod is still not available in PATH. Restart the terminal and run this script again."
    exit 1
  fi

  echo "MongoDB installed successfully: $(mongod --version | awk '/db version/ {print $3; exit}')"
}

start_mongodb() {
  CURRENT_STEP="Start MongoDB"
  echo
  echo "[3/5] Starting MongoDB service..."

  install_homebrew_if_missing

  if brew services list | awk '$1 == "mongodb-community" && $2 == "started" {found=1} END {exit !found}'; then
    echo "MongoDB service is already running."
    return 0
  fi

  brew services start mongodb-community
  echo "MongoDB service started."
}

install_dependencies() {
  CURRENT_STEP="Install project dependencies"
  echo
  echo "[4/5] Installing project dependencies..."

  if ! command -v npm >/dev/null 2>&1; then
    log_error "$CURRENT_STEP" "npm was not found even though Node.js is installed."
    exit 1
  fi

  npm install
  echo "Project dependencies are installed."
}

start_server() {
  CURRENT_STEP="Start Node.js server"
  echo
  echo "[5/5] Starting Node.js server..."
  echo "Press Ctrl+C to stop the server."
  echo

  npm start
}

main() {
  cd "$PROJECT_DIR"

  echo
  echo "========================================"
  echo "WealthFlow API setup for macOS/Linux"
  echo "========================================"
  echo "Project directory: $PROJECT_DIR"
  echo "Error log: $LOG_FILE"
  echo

  require_supported_os
  run_step "Check Node.js" check_node
  run_step "Check MongoDB" check_mongodb
  run_step "Start MongoDB" start_mongodb
  run_step "Install project dependencies" install_dependencies
  run_step "Start Node.js server" start_server
}

main "$@"
