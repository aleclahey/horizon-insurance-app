import DataTable from "../components/DataTable";
import { getCustomers, getCustomer } from "../../utils/api";

export default function Customer() {
  return (
    <DataTable
      title="Customers"
      blurb="Customer records from customers.dat, served by the CUSTOMER program."
      noun="customer"
      fetchAll={getCustomers}
      fetchOne={getCustomer}
    />
  );
}