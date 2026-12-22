export default function StudioLoading() {
  return (
    <div className="forge-loader is-static" role="status" aria-live="polite" aria-label="Loading Portfolio Studio">
      <div className="forge-loader-top" aria-hidden="true"><i /></div>
      <div className="forge-loader-center">
        <div className="forge-loader-mark">
          <span>PortfolioForge</span>
          <i aria-hidden="true">.</i>
        </div>
        <div className="forge-loader-track" aria-hidden="true"><i /></div>
        <p className="forge-loader-sub">OPENING STUDIO</p>
      </div>
    </div>
  );
}
