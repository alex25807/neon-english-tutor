/** Verified against Wikimedia Commons imageinfo/extmetadata (2026-12-02). */

export interface PhotoCredit {
  file: string;
  author: string;
  sourceUrl: string;
  license: string;
  licenseUrl: string;
  commonsTitle: string;
  modified: boolean;
}

const giraffe: Omit<PhotoCredit, "file"> = {
  author: "Luca Galuzzi",
  sourceUrl: "https://commons.wikimedia.org/wiki/File:Giraffe_Ithala_KZN_South_Africa_Luca_Galuzzi_2004.JPG",
  license: "CC BY-SA 2.5",
  licenseUrl: "https://creativecommons.org/licenses/by-sa/2.5/",
  commonsTitle: "Giraffe Ithala KZN South Africa Luca Galuzzi 2004.JPG",
  modified: true,
};

export const PHOTO_CREDITS: Record<string, PhotoCredit> = {
  "zoo.webp": { file: "zoo.webp", ...giraffe },
  "compare-giraffe.webp": { file: "compare-giraffe.webp", ...giraffe },
  "room.webp": {
    file: "room.webp",
    author: "Shixart1985",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Cozy_living_room_with_a_gray_sofa.jpg",
    license: "CC BY 2.0",
    licenseUrl: "https://creativecommons.org/licenses/by/2.0/",
    commonsTitle: "Cozy living room with a gray sofa.jpg",
    modified: true,
  },
  "cafe.webp": {
    file: "cafe.webp",
    author: "USDA / Arad",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Orange_juice_1_edit1.jpg",
    license: "Public domain",
    licenseUrl: "https://creativecommons.org/publicdomain/mark/1.0/",
    commonsTitle: "Orange juice 1 edit1.jpg",
    modified: true,
  },
  "weather.webp": {
    file: "weather.webp",
    author: "Lance Vanlewen",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:White_Cumulus_Clouds_against_Blue_Sky_(2).jpg",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    commonsTitle: "White Cumulus Clouds against Blue Sky (2).jpg",
    modified: true,
  },
  "compare-cat.webp": {
    file: "compare-cat.webp",
    author: "Alvesgaspar",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Cat_November_2010-1a.jpg",
    license: "CC BY-SA 3.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/",
    commonsTitle: "Cat November 2010-1a.jpg",
    modified: true,
  },
  "park.webp": {
    file: "park.webp",
    author: "Steve Daniels",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Path_through_the_trees_in_Albert_Park_-_geograph.org.uk_-_1299806.jpg",
    license: "CC BY-SA 2.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0/",
    commonsTitle: "Path through the trees in Albert Park - geograph.org.uk - 1299806.jpg",
    modified: true,
  },
  "school.webp": {
    file: "school.webp",
    author: "Onderwijsgek",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Empty_classroom.jpg",
    license: "CC BY-SA 3.0 NL",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/nl/",
    commonsTitle: "Empty classroom.jpg",
    modified: true,
  },
  "shop.webp": {
    file: "shop.webp",
    author: "Allen Brewer",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:A_fruit_stand_in_Mauritius.jpg",
    license: "CC BY 2.0",
    licenseUrl: "https://creativecommons.org/licenses/by/2.0/",
    commonsTitle: "A fruit stand in Mauritius.jpg",
    modified: true,
  },
  "doctor.webp": {
    file: "doctor.webp",
    author: "Stethoscopes",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Doctors_stethoscope_1.jpg",
    license: "CC BY-SA 3.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/",
    commonsTitle: "Doctors stethoscope 1.jpg",
    modified: true,
  },
  "clock.webp": {
    file: "clock.webp",
    author: "Eder Pozo Pérez",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Round_analog_clock_(Unsplash).jpg",
    license: "CC0",
    licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
    commonsTitle: "Round analog clock (Unsplash).jpg",
    modified: true,
  },
  "hello.webp": {
    file: "hello.webp",
    author: "Amtec Photos",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Man_and_Woman_Shaking_Hands.jpg",
    license: "CC BY-SA 2.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0/",
    commonsTitle: "Man and Woman Shaking Hands.jpg",
    modified: true,
  },
  "phone.webp": {
    file: "phone.webp",
    author: "Pixel.la",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Apple-iphone-smartphone-desk_(24243796611).jpg",
    license: "CC0",
    licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
    commonsTitle: "Apple-iphone-smartphone-desk (24243796611).jpg",
    modified: true,
  },
  "farm-city.webp": {
    file: "farm-city.webp",
    author: "Jeffrey M. Vinocur",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Philadelphia_skyline-daytime-crop1.jpg",
    license: "CC BY 2.5",
    licenseUrl: "https://creativecommons.org/licenses/by/2.5/",
    commonsTitle: "Philadelphia skyline-daytime-crop1.jpg",
    modified: true,
  },
  "farm-cow.webp": {
    file: "farm-cow.webp",
    author: "Martin Abegglen",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Dairy_cows_on_pasture_in_Ireland.jpg",
    license: "CC BY-SA 2.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0/",
    commonsTitle: "Dairy cows on pasture in Ireland.jpg",
    modified: true,
  },
  "picnic.webp": {
    file: "picnic.webp",
    author: "Jeremy Noble",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Picnic_basket_01.jpg",
    license: "CC BY 2.0",
    licenseUrl: "https://creativecommons.org/licenses/by/2.0/",
    commonsTitle: "Picnic basket 01.jpg",
    modified: true,
  },
  "tent.webp": {
    file: "tent.webp",
    author: "National Park Service",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:A_small_tent_with_a_blue_tarp_draped_over_it_sits_in_a_clearing_between_trees._(46645bde-1a56-4bca-bdcf-5d48330ee411).jpg",
    license: "Public domain",
    licenseUrl: "https://creativecommons.org/publicdomain/mark/1.0/",
    commonsTitle: "A small tent with a blue tarp draped over it sits in a clearing between trees. (46645bde-1a56-4bca-bdcf-5d48330ee411).jpg",
    modified: true,
  },
  "card.webp": {
    file: "card.webp",
    author: "R. Wilkerson & Co.",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:1923_-_East_Knoyle_postcard_-_back.jpg",
    license: "Public domain",
    licenseUrl: "https://creativecommons.org/publicdomain/mark/1.0/",
    commonsTitle: "1923 - East Knoyle postcard - back.jpg",
    modified: true,
  },
};

export function photoCredit(file: string): PhotoCredit {
  const credit = PHOTO_CREDITS[file];
  if (!credit) throw new Error(`missing photo credit for ${file}`);
  return credit;
}

export const PHOTO_CREDIT_LIST: PhotoCredit[] = Object.values(PHOTO_CREDITS);

const FREE_LICENSE = /^(CC0|CC BY(-SA)? \d\.\d( NL)?|Public domain)$/;

export function isFreeLicense(license: string): boolean {
  return FREE_LICENSE.test(license);
}
