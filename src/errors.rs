// Copyright 2026 ByteLand Technology Limited
// SPDX-License-Identifier: MIT

//! Error types that a caller must tell apart.
//!
//! Most errors are `anyhow` errors with a message for the user. The types here mark the
//! cases where the code changes its behavior. A caller finds them with `downcast_ref`, so
//! a change of a message text cannot change the behavior.

use std::fmt;

/// Failure of one Chrome DevTools Protocol command.
#[derive(Debug)]
pub(crate) enum CdpError {
    /// The connection is closed.
    ConnectionClosed,
    /// No reply to `method` arrived in the time limit.
    Timeout {
        /// CDP method name.
        method: String,
    },
    /// The connection closed while `method` waited for its reply.
    ClosedDuring {
        /// CDP method name.
        method: String,
    },
    /// Chrome answered with a protocol error.
    Protocol {
        /// Error message from Chrome.
        message: String,
    },
    /// The script of a `Runtime.evaluate` command threw an exception.
    JavaScript {
        /// Exception description from the page.
        message: String,
    },
}

impl fmt::Display for CdpError {
    /// Writes the message for the user.
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            Self::ConnectionClosed => write!(f, "Chrome CDP connection closed"),
            Self::Timeout { method } => write!(f, "Timed out waiting for CDP command {method}"),
            Self::ClosedDuring { method } => write!(f, "Chrome CDP closed during {method}"),
            Self::Protocol { message } => write!(f, "Chrome CDP error: {message}"),
            Self::JavaScript { message } => write!(f, "JavaScript error: {message}"),
        }
    }
}

impl std::error::Error for CdpError {}

/// Error from a wait that ended while the provider can still finish the submitted work.
///
/// The idle monitor keeps the page open after this error, because the result is not known.
#[derive(Debug)]
pub(crate) struct OutcomeUnknown(pub(crate) String);

impl fmt::Display for OutcomeUnknown {
    /// Writes the message for the user.
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.write_str(&self.0)
    }
}

impl std::error::Error for OutcomeUnknown {}

impl OutcomeUnknown {
    /// Returns an error with `message` that marks the outcome as unknown.
    pub(crate) fn error(message: &str) -> anyhow::Error {
        Self(message.to_string()).into()
    }
}

/// Error that means the Chrome profile has no Google Flow session.
#[derive(Debug)]
pub(crate) struct NotSignedIn(pub(crate) String);

impl fmt::Display for NotSignedIn {
    /// Writes the message for the user.
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.write_str(&self.0)
    }
}

impl std::error::Error for NotSignedIn {}
