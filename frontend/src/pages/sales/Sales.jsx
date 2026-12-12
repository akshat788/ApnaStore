
import BarChartRoundedIcon from "@mui/icons-material/BarChartRounded";
import { useTranslation } from "react-i18next";

import PagePlaceholder from "../../components/common/PagePlaceholder";

function Sales() {
  const { t } = useTranslation();

  return (
    <PagePlaceholder
      title={t("navigation.sales")}
      icon={<BarChartRoundedIcon />}
    />
  );
}

export default Sales;
