
import DashboardRoundedIcon from "@mui/icons-material/DashboardRounded";
import { useTranslation } from "react-i18next";

import PagePlaceholder from "../../components/common/PagePlaceholder";

function Dashboard() {
  const { t } = useTranslation();

  return (
    <PagePlaceholder
      title={t("navigation.dashboard")}
      icon={<DashboardRoundedIcon />}
    />
  );
}

export default Dashboard;
