// SAP UI5 FooterBar — sticky page action bar at bottom
export default function FooterBar({ left, right, children }) {
  if (children) {
    return <div className="sap-footer">{children}</div>;
  }
  return (
    <div className="sap-footer">
      <div className="flex items-center gap-2">{left}</div>
      <div className="flex-1" />
      <div className="flex items-center gap-2">{right}</div>
    </div>
  );
}
