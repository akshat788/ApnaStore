
import AccountBalanceWalletRoundedIcon from "@mui/icons-material/AccountBalanceWalletRounded";
import { useTranslation } from "react-i18next";

import PagePlaceholder from "../../components/common/PagePlaceholder";

function Expenses() {
  const { t } = useTranslation();

  return (
    <PagePlaceholder
      title={t("navigation.expenses")}
      icon={<AccountBalanceWalletRoundedIcon />}
    />
  );
}

export default Expenses;
