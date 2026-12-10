import Foundation
import Capacitor
import UIKit

@objc(ScreenProtectionPlugin)
public class ScreenProtectionPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "ScreenProtectionPlugin"
    public let jsName = "ScreenProtection"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "setProtected", returnType: CAPPluginReturnPromise)
    ]

    private var isProtected = false
    private var overlay: UIView?
    private var hideWorkItem: DispatchWorkItem?

    override public func load() {
        NotificationCenter.default.addObserver(
            self,
            selector: #selector(appWillResignActive),
            name: UIApplication.willResignActiveNotification,
            object: nil
        )
        NotificationCenter.default.addObserver(
            self,
            selector: #selector(appDidBecomeActive),
            name: UIApplication.didBecomeActiveNotification,
            object: nil
        )
        NotificationCenter.default.addObserver(
            self,
            selector: #selector(screenshotTaken),
            name: UIApplication.userDidTakeScreenshotNotification,
            object: nil
        )
        NotificationCenter.default.addObserver(
            self,
            selector: #selector(captureStateChanged),
            name: UIScreen.capturedDidChangeNotification,
            object: nil
        )
        captureStateChanged()
    }

    deinit {
        NotificationCenter.default.removeObserver(self)
    }

    @objc public func setProtected(_ call: CAPPluginCall) {
        let enabled = call.getBool("enabled") ?? false
        DispatchQueue.main.async {
            self.isProtected = enabled
            if !enabled {
                self.hideOverlay()
            } else if UIScreen.main.isCaptured {
                self.showOverlay(title: "Enregistrement détecté", message: "La conversation reste masquée pendant la capture.")
            }
            call.resolve()
        }
    }

    @objc private func screenshotTaken() {
        guard isProtected else { return }
        DispatchQueue.main.async {
            self.notifyListeners("screenshotTaken", data: nil)
            self.showOverlay(title: "Capture détectée", message: "Cette conversation est protégée.")
            self.scheduleOverlayHide(after: 1.6)
        }
    }

    @objc private func captureStateChanged() {
        DispatchQueue.main.async {
            guard self.isProtected else { return }
            if UIScreen.main.isCaptured {
                self.showOverlay(title: "Enregistrement détecté", message: "La conversation reste masquée pendant la capture.")
            } else if self.overlay != nil {
                self.hideOverlay()
            }
        }
    }

    @objc private func appWillResignActive() {
        guard isProtected else { return }
        showOverlay(title: "Contenu masqué", message: "Chathouz protège cette conversation.")
    }

    @objc private func appDidBecomeActive() {
        guard isProtected else { return }
        if UIScreen.main.isCaptured {
            showOverlay(title: "Enregistrement détecté", message: "La conversation reste masquée pendant la capture.")
        } else {
            hideOverlay()
        }
    }

    private func scheduleOverlayHide(after seconds: TimeInterval) {
        hideWorkItem?.cancel()
        let workItem = DispatchWorkItem { [weak self] in
            guard let self else { return }
            if !UIScreen.main.isCaptured {
                self.hideOverlay()
            }
        }
        hideWorkItem = workItem
        DispatchQueue.main.asyncAfter(deadline: .now() + seconds, execute: workItem)
    }

    private func showOverlay(title: String, message: String) {
        guard let container = webView?.superview else { return }
        hideWorkItem?.cancel()
        if let overlay {
            (overlay.viewWithTag(42) as? UILabel)?.text = title
            (overlay.viewWithTag(43) as? UILabel)?.text = message
            return
        }

        let overlay = UIView(frame: container.bounds)
        overlay.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        overlay.backgroundColor = UIColor(red: 0.055, green: 0.059, blue: 0.09, alpha: 1)

        let titleLabel = UILabel()
        titleLabel.tag = 42
        titleLabel.text = title
        titleLabel.textColor = .white
        titleLabel.font = .systemFont(ofSize: 20, weight: .semibold)
        titleLabel.textAlignment = .center
        titleLabel.translatesAutoresizingMaskIntoConstraints = false

        let messageLabel = UILabel()
        messageLabel.tag = 43
        messageLabel.text = message
        messageLabel.textColor = UIColor(white: 0.78, alpha: 1)
        messageLabel.font = .systemFont(ofSize: 14, weight: .regular)
        messageLabel.textAlignment = .center
        messageLabel.numberOfLines = 0
        messageLabel.translatesAutoresizingMaskIntoConstraints = false

        let badge = UILabel()
        badge.text = "MODE PRIVÉ"
        badge.textColor = UIColor(red: 0.54, green: 0.38, blue: 0.95, alpha: 1)
        badge.font = .systemFont(ofSize: 11, weight: .bold)
        badge.textAlignment = .center
        badge.translatesAutoresizingMaskIntoConstraints = false

        overlay.addSubview(badge)
        overlay.addSubview(titleLabel)
        overlay.addSubview(messageLabel)
        NSLayoutConstraint.activate([
            badge.centerXAnchor.constraint(equalTo: overlay.centerXAnchor),
            badge.centerYAnchor.constraint(equalTo: overlay.centerYAnchor, constant: -52),
            titleLabel.leadingAnchor.constraint(equalTo: overlay.leadingAnchor, constant: 32),
            titleLabel.trailingAnchor.constraint(equalTo: overlay.trailingAnchor, constant: -32),
            titleLabel.topAnchor.constraint(equalTo: badge.bottomAnchor, constant: 14),
            messageLabel.leadingAnchor.constraint(equalTo: overlay.leadingAnchor, constant: 40),
            messageLabel.trailingAnchor.constraint(equalTo: overlay.trailingAnchor, constant: -40),
            messageLabel.topAnchor.constraint(equalTo: titleLabel.bottomAnchor, constant: 8)
        ])

        container.addSubview(overlay)
        self.overlay = overlay
    }

    private func hideOverlay() {
        hideWorkItem?.cancel()
        hideWorkItem = nil
        overlay?.removeFromSuperview()
        overlay = nil
    }
}
