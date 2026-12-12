
import SettingsRoundedIcon from "@mui/icons-material/SettingsRounded";
import { useTranslation } from "react-i18next";

import PagePlaceholder from "../../components/common/PagePlaceholder";

function Settings() {
  const { t } = useTranslation();

  return (
    <PagePlaceholder
      title={t("navigation.settings")}
      icon={<SettingsRoundedIcon />}
    />
  );
}

export default Settings;
