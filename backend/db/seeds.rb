
if MasterItem.exists?
  puts "Seed skipped: Data already exists."
  return
end

brands = [
  { code: "BR001", name: "Toyota", active: true },
  { code: "BR002", name: "Honda", active: true },
  { code: "BR003", name: "Nissan", active: true },
  { code: "BR004", name: "Mazda", active: true },
  { code: "BR005", name: "Suzuki", active: false },
  { code: "BR006", name: "Mitsubishi", active: true },
  { code: "BR007", name: "BMW", active: true },
  { code: "BR008", name: "Ford", active: false },
  { code: "BR009", name: "Volvo", active: true },
  { code: "BR010", name: "Isuzu", active: true },
  { code: "BR011", name: "Hyundai", active: false },
  { code: "BR012", name: "Kia", active: true }
]

brands.each do |brand|
  next if MasterItem.where(
    "LOWER(TRIM(code)) = ?", brand[:code].downcase
  ).exists?

  MasterItem.create!(brand)
end

puts "Seed completed. Total items: #{MasterItem.count}"
