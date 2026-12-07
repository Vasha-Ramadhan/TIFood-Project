// #status #buka-tutup #hasil: isOpen + message
function shopStatus() {
    const now = nowWIB();
    const day = now.getDay();
    const hour = now.getHours();
    const openTime = Number(shop.openTime.slice(0, 2));
    const closeTime = Number(shop.closeTime.slice(0, 2));
    const isWeekday = day >= 1 && day <= 5;

    // #libur-manual
    if (shop.isClosed) 
        return { 
            isOpen: false, message: "Stan libur sementara. Cek lagi nanti ya." 
        };

          // #sedang-buka
    if (isWeekday && hour >= openTime && hour < closeTime)
        return {
            isOpen: true, message: ""
        };
    
         // #belum-buka
    if (isWeekday && hour < openTime)
        return {
            isOpen: false, message: "Buka hari ini pukul " + shop.openTime
        };
         // #jumat-sabtu-minggu #buka-lagi-Senin
    if (day === 5 || day === 6 || day === 0)
        return {
            isOpen: false, message: "Buka lagi Senin pukul " + shop.openTime
        };
    return { 
        isOpen: false, message: "Buka lagi besok pukul " + shop.openTime
    };
}