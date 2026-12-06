import DataTable from "../components/DataTable";
import { getPolicies, getPolicy } from "../utils/api";

export default function Policy() {
  return (
    <DataTable
      title="Policies"
      blurb="Policies served by the POLICY program."
      noun="policy"
      fetchAll={getPolicies}
      fetchOne={getPolicy}
    />
  );
}