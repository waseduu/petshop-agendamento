function validate(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const erros = result.error.errors.map(e => e.message).join(', ');
      return res.status(400).json({ erro: erros });
    }
    req.body = result.data;
    next();
  };
}

module.exports = { validate };
