export  const getFileMetaData = (file: Express.Multer.File) => {
  // Return filename, path, mimetype and size
  const { filename, path, mimetype, size } = file;

  return {
    filename,
    path,
    mimetype,
    size,
  };
};
