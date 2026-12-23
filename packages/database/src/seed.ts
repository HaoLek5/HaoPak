export const initial = [
  "Minh Anh",
  "Quốc Bảo",
  "",
  "Hà My",
  "Ngọc Mai",
  "Văn Nam",
  "Thùy Linh",
  "",
  "Hoàng Sơn",
  "Khánh Vy",
  "Đức Huy",
  "",
].map((name, i) => {
  const rent = (30 + (i % 4) * 2) * 100000;
  return {
    name,
    rent,
    code: String(101 + Math.floor(i / 4) * 100 + (i % 4)),
    codeKey: String(101 + Math.floor(i / 4) * 100 + (i % 4)),
    floor: 1 + Math.floor(i / 4),
    paid: name && i % 3 ? rent : 0,
  };
});
