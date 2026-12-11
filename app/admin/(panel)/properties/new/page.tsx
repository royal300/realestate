import { PageTitle } from "@/components/admin/Notice";
import { PropertyForm } from "../PropertyForm";
import { formOptions } from "../data";

export default async function NewProperty() {
  return (
    <>
      <PageTitle title="Add property" />
      <PropertyForm p={null} {...await formOptions()} />
    </>
  );
}
