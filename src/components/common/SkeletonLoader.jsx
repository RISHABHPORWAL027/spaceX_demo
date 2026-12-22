export function SkeletonLoader({ rows = 3 }) {
  return (
    <>
      {Array.from({ length: rows }).map((_, index) => (
        <tr key={index} aria-hidden="true">
          <td>
            <div className="skeleton-box skeleton-line" style={{ width: '70%' }} />
            <div className="skeleton-box skeleton-line skeleton-line--short" />
          </td>
          <td>
            <div className="skeleton-box skeleton-line" style={{ width: '90px', marginBottom: 0 }} />
          </td>
          <td>
            <div className="skeleton-box skeleton-line" style={{ width: '95px', marginBottom: 0 }} />
          </td>
          <td>
            <div className="skeleton-box skeleton-line" style={{ width: '92%' }} />
            <div className="skeleton-box skeleton-line skeleton-line--short" style={{ width: '65%' }} />
          </td>
          <td>
            <div className="skeleton-box skeleton-patch" />
          </td>
        </tr>
      ))}
    </>
  );
}

