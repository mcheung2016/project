angular.module('app', [])
.controller('FeedController', function($scope, $http) {
  $scope.events = [];
  $scope.newEvent = {};
  $scope.error = null;
  $scope.counts = {
    low: 0,
    normal: 0,
    high: 0
  };

  // recalculate how many events exist for each priority
  function updateCounts() {
    $scope.counts = {
      low: 0,
      normal: 0,
      high: 0
    };

    $scope.events.forEach(function(event) {
      $scope.counts[event.priority]++;
    });
  }

  // load the current event buffer when the page starts
  function loadEvents() {
    $http.get('http://localhost:3000/events')
      .then(function(response) {
        $scope.events = response.data;
        updateCounts();
      })
      .catch(function() {
        $scope.error = 'failed to load events';
      });
  }

  // open websocket connection for real-time updates
  const ws = new WebSocket('ws://localhost:3000');

  ws.onmessage = function(message) {
    const event = JSON.parse(message.data);

    $scope.$apply(function() {
      // add new event to top of list
      $scope.events.unshift(event);

      // keep frontend list aligned with max buffer size
      if ($scope.events.length > 50) {
        $scope.events = $scope.events.slice(0, 50);
      }

      updateCounts();
    });
  };

  ws.onerror = function() {
    $scope.$apply(function() {
      $scope.error = 'websocket connection error';
    });
  };

  // submit a new event from the form
  $scope.submit = function() {
    $scope.error = null;

    $http.post('http://localhost:3000/events', $scope.newEvent)
      .then(function() {
        // clear form after successful submission
        $scope.newEvent = {};
      })
      .catch(function(error) {
        // handle backend errors with user-friendly messages
        if (error.status === 429) {
          $scope.error = 'buffer is full of high-priority events';
        } 
        else if (error.status === 400) {
          $scope.error = 'invalid event input';
        } 
        else {
          $scope.error = 'failed to submit event';
        }
      });
  };

  loadEvents();
});
