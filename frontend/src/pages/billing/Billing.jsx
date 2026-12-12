
import ReceiptLongRoundedIcon from "@mui/icons-material/ReceiptLongRounded";
import { useTranslation } from "react-i18next";

import PagePlaceholder from "../../components/common/PagePlaceholder";

function Billing() {
  const { t } = useTranslation();

  return (
    <PagePlaceholder
      title={t("navigation.billing")}
      icon={<ReceiptLongRoundedIcon />}
    />
  );
}

export default Billing;
