
import Inventory2RoundedIcon from "@mui/icons-material/Inventory2Rounded";
import { useTranslation } from "react-i18next";

import PagePlaceholder from "../../components/common/PagePlaceholder";

function Products() {
  const { t } = useTranslation();

  return (
    <PagePlaceholder
      title={t("navigation.products")}
      icon={<Inventory2RoundedIcon />}
    />
  );
}

export default Products;
