export const registerUser = async (req, res, next ) => {
  const { username, email, password } = req.body;
  try{
     
  }catch(err){
    next(err);
  }
}