// Edita aquí las APIs. Para agregar otra red: añade una línea en providers.
window.CFG={base:'https://api.delirius.online',
 search:{spotify:{path:'/search/spotify',param:'q',limit:10},pinterest:{path:'/search/pinterest',param:'text'}},
 providers:[
  {re:/(^|\.)spotify\.com$/,path:'/download/spotifydl',hint:'audio'},
  {re:/(^|\.)(pinterest\.[a-z.]+|pin\.it)$/,path:'/download/pinterestdl',hint:'image'},
  // Ajusta estas rutas si tu API usa otras:
  {re:/(^|\.)tiktok\.com$/,path:'/download/tiktok',hint:'video'},
  {re:/(^|\.)instagram\.com$/,path:'/download/instagram',hint:'video'},
  {re:/(^|\.)(facebook\.com|fb\.watch)$/,path:'/download/facebook',hint:'video'}
 ]};
