export const extractPlayers = (playersData) => {
  if (!Array.isArray(playersData)) return [];
  return playersData.filter((item) => item && !item._meta);
};

export const extractCustomDesign = (playersData) => {
  if (!Array.isArray(playersData)) return '';
  const meta = playersData.find((item) => item && item._meta);
  return meta?.custom_design || '';
};

export const extractDesignLabel = (list) => {
  if (list?.product?.name) return list.product.name;
  const custom = extractCustomDesign(list?.players_data);
  if (custom) return custom;
  return 'Por definir / Sin diseño';
};
