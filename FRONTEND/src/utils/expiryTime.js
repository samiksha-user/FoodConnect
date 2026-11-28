export const getExpiryTimeLeft = (expiryDate, now = new Date()) => {
  if (!expiryDate) {
    return { label: "No expiry date", tone: "muted" };
  }

  const date = new Date(expiryDate);

  if (Number.isNaN(date.getTime())) {
    return { label: "No expiry date", tone: "muted" };
  }

  const diff = date.getTime() - now.getTime();

  if (diff <= 0) {
    return { label: "Expired", tone: "expired" };
  }

  const totalMinutes = Math.floor(diff / 60000);

  if (totalMinutes < 1) {
    return { label: "Less than 1 min left", tone: "soon" };
  }

  const totalHours = Math.floor(totalMinutes / 60);
  const days = Math.floor(totalHours / 24);

  if (days > 0) {
    return {
      label: `${days} ${days === 1 ? "day" : "days"} left`,
      tone: days === 1 ? "soon" : "normal",
    };
  }

  if (totalHours > 0) {
    return {
      label: `${totalHours} hr left`,
      tone: totalHours <= 2 ? "soon" : "normal",
    };
  }

  return {
    label: `${totalMinutes} ${totalMinutes === 1 ? "min" : "min"} left`,
    tone: "soon",
  };
};

export const expiryToneClass = (tone) => {
  if (tone === "expired") return "text-red-600";
  if (tone === "soon") return "text-amber-600";
  if (tone === "normal") return "text-green-600";
  return "text-gray-500";
};
