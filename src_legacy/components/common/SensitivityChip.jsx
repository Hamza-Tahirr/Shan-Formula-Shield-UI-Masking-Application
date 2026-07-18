// SAP ObjectStatus-styled sensitivity chip
export default function SensitivityChip({ level }) {
  if (level === 'Critical')   return <span className="sap-os sap-os-error">Critical</span>;
  if (level === 'Restricted') return <span className="sap-os sap-os-warning">Restricted</span>;
  return <span className="sap-os sap-os-success">Normal</span>;
}
