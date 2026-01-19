/** @format */

"use strict";

// bsapi/seeders/YYYYMMDDHHMMSS-resident-seeder.js

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const now = new Date();

    await queryInterface.bulkInsert(
      "residents",
      [
        {
          first_name: "Juan",
          middle_name: "C",
          last_name: "Dela Cruz",
          date_of_birth: "1985-05-15",
          place_of_birth: "Sibalom, Antique",
          gender: "Male",
          nationality: "Filipino", // <--- THIS LINE IS ADDED/CONFIRMED
          house_number: "123",
          street_name: "Main St",
          barangay: "Poblacion",
          city_municipality: "Sibalom",
          province: "Antique",
          postal_code: "5713",
          contact_number: "09123456789",
          email: "juan.delacruz@example.com",
          created_at: now,
          updated_at: now,
          deleted_at: null,
        },
        {
          first_name: "Maria",
          middle_name: null,
          last_name: "Santos",
          date_of_birth: "1990-11-22",
          place_of_birth: "San Jose, Antique",
          gender: "Female",
          nationality: "Filipino", // <--- THIS LINE IS ADDED/CONFIRMED
          house_number: "45",
          street_name: "Sampaguita St",
          barangay: "Nogaling",
          city_municipality: "Sibalom",
          province: "Antique",
          postal_code: "5713",
          contact_number: "09201234567",
          email: "maria.santos@example.com",
          created_at: now,
          updated_at: now,
          deleted_at: null,
        },
        {
          first_name: "Pedro",
          middle_name: "D",
          last_name: "Reyes",
          date_of_birth: "1970-01-01",
          place_of_birth: "Hamtic, Antique",
          gender: "Male",
          nationality: "Filipino", // <--- THIS LINE IS ADDED/CONFIRMED
          house_number: "789",
          street_name: "Mahogany Ave",
          barangay: "Sido",
          city_municipality: "Sibalom",
          province: "Antique",
          postal_code: "5713",
          contact_number: "09309876543",
          email: null,
          created_at: now,
          updated_at: now,
          deleted_at: null,
        },
        {
          first_name: "Elena",
          middle_name: "P",
          last_name: "Lopez",
          date_of_birth: "2000-07-30",
          place_of_birth: "Pandan, Antique",
          gender: "Female",
          nationality: "Filipino", // <--- THIS LINE IS ADDED/CONFIRMED
          house_number: "10",
          street_name: "Acacia St",
          barangay: "Odiong",
          city_municipality: "Sibalom",
          province: "Antique",
          postal_code: "5713",
          contact_number: "09170102030",
          email: "elena.lopez@example.com",
          created_at: now,
          updated_at: now,
          deleted_at: null,
        },
        {
          first_name: "Robert",
          middle_name: null,
          last_name: "Gonzales",
          date_of_birth: "1965-03-25",
          place_of_birth: "Culasi, Antique",
          gender: "Male",
          nationality: "Filipino", // <--- THIS LINE IS ADDED/CONFIRMED
          house_number: "50",
          street_name: "Dao St",
          barangay: "Pangpang",
          city_municipality: "Sibalom",
          province: "Antique",
          postal_code: "5713",
          contact_number: "09087654321",
          email: null,
          created_at: now,
          updated_at: now,
          deleted_at: null,
        },
      ],
      {}
    );
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete(
      "residents",
      {
        [Sequelize.Op.or]: [
          {
            first_name: "Juan",
            last_name: "Dela Cruz",
            date_of_birth: "1985-05-15",
          },
          {
            first_name: "Maria",
            last_name: "Santos",
            date_of_birth: "1990-11-22",
          },
          {
            first_name: "Pedro",
            last_name: "Reyes",
            date_of_birth: "1970-01-01",
          },
          {
            first_name: "Elena",
            last_name: "Lopez",
            date_of_birth: "2000-07-30",
          },
          {
            first_name: "Robert",
            last_name: "Gonzales",
            date_of_birth: "1965-03-25",
          },
        ],
      },
      {}
    );
  },
};
