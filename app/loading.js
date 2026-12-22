export default function Loading() {
  return (
    <div className="forge-loader is-static" role="status" aria-live="polite" aria-label="Loading PortfolioForge">
      <div className="forge-loader-top" aria-hidden="true"><i /></div>
      <div className="forge-loader-center">
        <div className="forge-loader-mark">
          <span>PortfolioForge</span>
          <i aria-hidden="true">.</i>
        </div>
        <div className="forge-loader-track" aria-hidden="true"><i /></div>
        <p className="forge-loader-sub">LOADING</p>
      </div>
    </div>
  );
}
