import { CloseButton, ProgressBar, Stack, Toast, ToastContainer } from 'react-bootstrap';

function SakuraIcon() {
    return (
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="3"
            strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            {[0, 72, 144, 216, 288].map((angle) => (
                <g key={angle} transform={`rotate(${angle} 32 32)`}>
                    <path d="M32 32C26 25 20.500 18 22 12C23.500 7 26.500 5 28.500 4.500L32 9L35.500 4.500C37.500 5 40.500 7 42 12C43.500 18 38 25 32 32Z" />
                    <path d="M32 28V20" />
                </g>
            ))}
            <circle cx="32" cy="32" r="3.500" fill="#fde6ee" />
        </svg>
    );
}

export default function Notification({
    showToast,
    closeToast,
    message,
    title = 'Added to Collection',
    delay = 4000,
}) {
    return (
        <ToastContainer
            position="top-end"
            containerPosition="fixed"
            className="p-3"
            style={{ zIndex: 1090 }}
        >
            <Toast
                show={showToast}
                onClose={closeToast}
                autohide
                delay={delay}
                className="sakura-toast overflow-hidden"
                style={{ '--sakura-delay': `${delay}ms` }}
            >
                <Toast.Body className="sakura-body position-relative">
                    <Stack direction="horizontal" gap={3} className="align-items-start">
                        <div className="sakura-icon d-flex flex-shrink-0 align-items-center justify-content-center rounded-circle">
                            <SakuraIcon />
                        </div>

                        <div className="flex-grow-1 pt-1">
                            <div className="sakura-title mb-1">{title}</div>
                            <div className="sakura-message">{message}</div>
                        </div>
                    </Stack>

                    <span className="sakura-sparkle position-absolute" aria-hidden="true" />
                    <CloseButton
                        className="sakura-close position-absolute"
                        onClick={closeToast}
                        aria-label="Close notification"
                    />
                </Toast.Body>

                <ProgressBar now={100} className="sakura-progress" aria-hidden="true" />
            </Toast>
        </ToastContainer>
    );
}