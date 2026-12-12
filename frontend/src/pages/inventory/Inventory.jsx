
import WarehouseRoundedIcon from "@mui/icons-material/WarehouseRounded";
import { useTranslation } from "react-i18next";

import PagePlaceholder from "../../components/common/PagePlaceholder";

function Inventory() {
  const { t } = useTranslation();

  return (
    <PagePlaceholder
      title={t("navigation.inventory")}
      icon={<WarehouseRoundedIcon />}
    />
  );
}

export default Inventory;
