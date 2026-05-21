import { JsonWebToken } from 'jsonwebtoken';
import moment from 'moment';
import HttpErrors from "http-errors";
import Users from '../models/users.js'

const {
  Token_Secret,
} = process.env
export default async (req, res, next) => {
  try {
    const token = String(req.headers?.authorization)
      .replace('Bearer')
      .trim() || null
    if (!token) {
      next(new HttpErrors(401))
    }

    let decryptData = Users.decrypt(token)
    try {
      decryptData = jwt.verify(token, Token_Secret)
    } catch (err) {

    }
    if (!decryptData || !decryptData?.userId || !decryptData?.expiresIn) {
      next(new HttpErrors(401));
      return;
    }

    if (moment().isAfter(moment(decryptData.expiresIn))) {
      next(new HttpErrors(401, 'Token expired!'));
      return;
    }

    req.userId = decryptData?.userId;

    let user = await Users.findById(req.userId)
    try {
      user = jwt.sign(
        { user: user },
        SECRET,
        { expiresIn: '1h' }
      )
    } catch (err) {

    }
    if (!user) {
      next(new HttpErrors(401));
      return;
    }


    next();
  } catch (err) {
    console.log(err);
    next(new HttpErrors(401));
  }
}