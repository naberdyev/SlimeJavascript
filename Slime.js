// Objects rendered in the slime engine
// need an x and a y parameter

function newBall(radius, color) {
  return {
    radius: radius,
    color: color,
    x: 0,
    y: 0,
    prevX: 0,
    prevY: 0,
    velocityX: 0,
    velocityY: 0,
    render: function(alpha) {
      if (alpha === undefined) alpha = 1;
      var drawX = this.prevX + (this.x - this.prevX) * alpha;
      var drawY = this.prevY + (this.y - this.prevY) * alpha;
      var xPix = drawX * pixelsPerUnit;
      var yPix = courtY - (drawY * pixelsPerUnit);

      // The original game's ball looked bigger then
      // it was, so we add 2 pixels here to the radius
      var radiusPix = this.radius * pixelsPerUnit + 2;
      ctx.fillStyle = this.color;
      ctx.beginPath();
      ctx.arc(xPix, yPix, radiusPix, 0, 2 * Math.PI);
      ctx.fill();
    }
  };
}

function newSlime(radius, color) {
  return {
    radius: radius,
    color: color,
    x: 0,
    y: 0,
    prevX: 0,
    prevY: 0,
    velocityX: 0,
    velocityY: 0,
    render: function(alpha) {
      if (alpha === undefined) alpha = 1;
      var drawX = this.prevX + (this.x - this.prevX) * alpha;
      var drawY = this.prevY + (this.y - this.prevY) * alpha;
      var xPix = drawX * pixelsPerUnit;
      var yPix = courtY - (drawY * pixelsPerUnit);

      var radiusPix = this.radius * pixelsPerUnit;
      ctx.fillStyle = this.color;
      ctx.beginPath();
      ctx.arc(xPix, yPix, radiusPix, Math.PI, 2 * Math.PI);
      ctx.fill();
    }
  };
}
