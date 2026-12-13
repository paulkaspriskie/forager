
interface LoadingSpinnerProps {
  size?: number;
  className?: string;
}

export default function Loader({
  size = 24,
  className = "",
}: LoadingSpinnerProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="status"
      aria-label="Loading"
    >
      <style>
        {`
          .forager-spinner-dot {
            animation: forager-spinner-pulse 0.8s linear infinite;
          }

          .forager-spinner-dot:nth-child(2) {
            animation-delay: -0.65s;
          }

          .forager-spinner-dot:nth-child(3) {
            animation-delay: -0.5s;
          }

          @keyframes forager-spinner-pulse {
            93.75%, 100% {
              r: 3px;
            }

            46.875% {
              r: 0.2px;
            }
          }
        `}
      </style>

      <circle className="forager-spinner-dot" cx="4" cy="12" r="3" fill="currentColor" />
      <circle className="forager-spinner-dot" cx="12" cy="12" r="3" fill="currentColor" />
      <circle className="forager-spinner-dot" cx="20" cy="12" r="3" fill="currentColor" />
    </svg>
  );
}
