if (window.tailwind) {
  window.tailwind.config = {
    darkMode: 'class',
    theme: {
      extend: {
        colors: {
          plast: {
            50: '#f2f7f3',
            100: '#e0ede2',
            200: '#bfd9c4',
            500: '#2f7a4c',
            600: '#225435',
            700: '#1a4229',
            800: '#12251b',
            900: '#0a1510'
          },
          gold: {
            300: '#f8dc82',
            400: '#f2c44f',
            500: '#d4a017',
            600: '#b3820a'
          },
          ember: {
            400: '#ff7c52',
            500: '#d45834',
            600: '#b44323'
          },
          linen: '#f2efe6'
        }
      }
    }
  };
}