
import MenuBookRoundedIcon from "@mui/icons-material/MenuBookRounded";
import { useTranslation } from "react-i18next";

import PagePlaceholder from "../../components/common/PagePlaceholder";

function Customers() {
  const { t } = useTranslation();

  return (
    <PagePlaceholder
      title={t("navigation.customers")}
      icon={<MenuBookRoundedIcon />}
    />
  );
}

export default Customers;
